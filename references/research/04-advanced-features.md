# FreeSql 高级特性

## 全局过滤器

```csharp
fsql.GlobalFilter
    .Apply<ITenant>("test1", a => a.TenantId == TenantId.Value)
    .Apply<AuthorTest>("test2", a => a.Name == "11")
    .ApplyOnly<AuthorTest>("test3", a => a.Name == "11")
    .ApplyIf<TestAddEnum>("test4", () => TenantId.Value != 0, a => a.Id == TenantId.Value);
```

### 禁用过滤器
```csharp
fsql.Select<TestAddEnum>().DisableGlobalFilter("test1").ToList();
fsql.Select<TestAddEnum>().DisableGlobalFilter().ToList(); // 禁用所有
```

## 事务管理

### UnitOfWork 事务
```csharp
using (var uow = fsql.CreateUnitOfWork())
{
    await uow.Orm.Insert(item).ExecuteAffrowsAsync();
    await uow.Orm.Ado.ExecuteNoneQueryAsync(sql);
    // 注意：不要使用 fsql，否则不在一个事务
    uow.Commit();
}
```

### TransactionalAttribute（AOP 事务）
```csharp
[Transactional(Propagation = Propagation.Required)]
public async Task Test1()
{
    await _songRepository.InsertAsync(xxx1);
    await _detailRepository.DeleteAsync(xxx2);
}
```

### 6 种传播方式
- Required：如果当前没有事务，就新建一个事务
- Supports：支持当前事务，如果没有就以非事务方式执行
- Mandatory：使用当前事务，如果没有就抛出异常
- NotSupported：以非事务方式执行，如果存在事务就挂起
- Never：以非事务方式执行，如果存在事务就抛出异常
- Nested：嵌套事务

### 外部事务桥接
```csharp
using (var uow = fsql.CreateUnitOfWork(tran))
{
    // FreeSql 操作与外部事务保持一致
    uow.Commit(); // 只触发事件，不提交物理事务
}
```

### 悲观锁
```csharp
var user = fsql.Select<User>().ForUpdate(true).Where(a => a.Id == 1).ToOne();
// SqlServer: With(UpdLock, RowLock, NoWait)
```

## 多租户

### 方案一：按租户字段区分
```csharp
// 1. AsyncLocal 存储租户 ID
public class TenantManager
{
    static AsyncLocal<int> _asyncLocal = new AsyncLocal<int>();
    public static int Current { get => _asyncLocal.Value; set => _asyncLocal.Value = value; }
}

// 2. 全局过滤器
fsql.GlobalFilter.ApplyIf<ITenant>("TenantFilter",
    () => TenantManager.Current > 0,
    a => a.TenantId == TenantManager.Current);

// 3. AOP 自动设置租户字段
fsql.Aop.AuditValue += (_, e) =>
{
    if (TenantManager.Current > 0 && e.Property.Name == "TenantId")
        e.Value = TenantManager.Current;
};
```

### 方案二：按租户分表
```csharp
var goodsRepository = fsql.GetRepository<Goods>(null, old => $"{Goods}_{TenantManager.Current}");
```

### 方案三：按租户分库（FreeSql.Cloud）
```csharp
FreeSqlCloud<string> fsql = new FreeSqlCloud<string>();
fsql.Register("main", () => new FreeSqlBuilder()...Build());
fsql.Register(tenant, () => new FreeSqlBuilder()...Build());
fsql.Change(tenant);
```

## 读写分离

```csharp
static IFreeSql fsql = new FreeSql.FreeSqlBuilder()
    .UseConnectionString(FreeSql.DataType.MySql, connstr)
    .UseSlave("connectionString1", "connectionString2")
    .Build();

fsql.Select<T>().Where(a => a.Id == 1).ToOne(); // 读从库（默认）
fsql.Select<T>().Master().WhereId(a => a.Id == 1).ToOne(); // 强制读主库
```

## 分表分库

### 手工分表 AsTable
```csharp
var repo = fsql.GetRepository<Log>();
repo.AsTable(oldname => $"{oldname}_201903");
```

### 自动分表（按时间）
```csharp
[Table(Name = "as_table_log_{yyyyMM}", AsTable = "createtime=2022-1-1(1 month)")]
class AsTableLog
{
    public Guid id { get; set; }
    public string msg { get; set; }
    public DateTime createtime { get; set; }
}
```

### 分库（FreeSql.Cloud）
```csharp
var fsql = new FreeSqlCloud();
fsql.Register(DbEnum.db1, () => new FreeSqlBuilder()...Build());
fsql.Register(DbEnum.db2, () => new FreeSqlBuilder()...Build());
fsql.EntitySteering = (_, e) =>
{
    if (e.EntityType == typeof(User)) e.DBKey = DbEnum.db2;
};
```

## AOP 事件

### 审计命令
```csharp
fsql.Aop.CommandBefore += (s, e) => { };
fsql.Aop.CommandAfter += (s, e) =>
{
    if (e.Exception != null) { /* 日志 */ }
};
```

### 审计属性值
```csharp
fsql.Aop.AuditValue += (s, e) =>
{
    if (e.Property.Name == "CreateTime") e.Value = DateTime.Now;
};
```

### 配置实体
```csharp
fsql.Aop.ConfigEntity += (s, e) =>
{
    e.ModifyResult.Name = "public." + e.ModifyResult.Name;
};
fsql.Aop.ConfigEntityProperty += (s, e) =>
{
    if (e.Property.PropertyType.IsEnum)
        e.ModifyResult.MapType = typeof(int);
};
```

### 自定义表达式解析
```csharp
fsql.Aop.ParseExpression += (s, e) =>
{
    if (e.Expression.NodeType == Call && e.Expression.Name == "get_Item")
        e.Result = "1111";
};
```

## WhereCascade

多表查询时向每个表附加条件：
```csharp
fsql.Select<t1>()
    .LeftJoin<t2>(...)
    .WhereCascade(x => x.IsDeleted == false)
    .ToList();
```

## 来源

- `filters.md`：全局过滤器
- `transaction.md`：事务管理
- `unitofwork-manager.md`：事务传播
- `multi-tenancy.md`：多租户方案
- `read-write-splitting.md`：读写分离
- `sharding.md`：分表分库
- `aop.md`：AOP 事件
