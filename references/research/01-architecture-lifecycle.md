# FreeSql 核心架构与生命周期

## 核心对象体系

```
IFreeSql（顶级 ORM 对象，单例）
  ├── FreeSqlBuilder（构建器）
  ├── CodeFirst（CodeFirst 迁移）
  ├── DbFirst（DbFirst 生成）
  ├── Ado（ADO.NET 底层访问）
  ├── Aop（AOP 事件）
  ├── GlobalFilter（全局过滤器）
  ├── Select<T>() / Insert<T>() / Update<T>() / Delete<T>()
  └── InsertOrUpdate<T>()

DbContext（EF Core 风格，需 FreeSql.DbContext 包）
  ├── DbSet<T>（实体集合）
  ├── SaveChanges()（提交事务）
  └── 多线程不安全

Repository（通用仓储，需 FreeSql.DbContext 包）
  ├── IBaseRepository<T>（泛型仓储）
  ├── BaseRepository<T>（继承仓储）
  ├── 状态管理（Attach/快照对比更新）
  └── 多线程不安全

UnitOfWork（事务封装）
  ├── Orm（IFreeSql 代理，与事务保持一致）
  ├── Commit() / Rollback()
  └── 支持外部事务桥接

UnitOfWorkManager（事务管理器）
  ├── Begin()（开启事务）
  ├── 支持 6 种传播方式
  └── 配合 TransactionalAttribute 使用

FreeSqlCloud（跨数据库/多租户管理）
  ├── Register()（注册数据库）
  ├── Change()（切换数据库）
  ├── EntitySteering（自动定向）
  └── 必须单例
```

## 生命周期规则

### IFreeSql
- **必须单例**：`services.AddSingleton<IFreeSql>(fsql)` 或 `static Lazy<IFreeSql>`
- **不要重复创建**：`Build()` 后应长期持有
- **官方警告**：「IFreeSql 在项目中应以单例声明，而不是在每次使用的时候创建」

### DbContext
- **多线程不安全**：不可在多个线程上同时操作
- **需依赖注入**：`services.AddFreeDbContext<SongContext>(options => options.UseFreeSql(fsql))`
- **OnConfiguring 中切勿重新 Build()**：直接指定静态 IFreeSql 对象

### Repository
- **多线程不安全**：「Repository 对象多线程不安全，因此不应在多个线程上同时对其执行工作」
- **临时用法**：`fsql.GetRepository<Song>()` 适合局部代码
- **依赖注入**：`services.AddFreeRepository()`

### UnitOfWork
- **uow 范围内不要使用 fsql**：「uow 范围内，尽量别使用 fsql 对象，以免不处在一个事务」
- **使用 uow.Orm 代替 fsql**：`uow.Orm.Insert(item)` 与事务保持一致

### FreeSqlCloud
- **必须单例**：`services.AddSingleton<IFreeSql>(fsql)`
- **Repository/UnitOfWorkManager 创建前先切换数据库**

## IOC 注入最佳实践

### ASP.NET Core 6+ 推荐方式

```csharp
// IFreeSql 单例
builder.Services.AddSingleton<IFreeSql>(fsqlFactory);

// DbContext 注入
builder.Services.AddFreeDbContext<SongContext>(options => options.UseFreeSql(fsql));

// Repository 注入
builder.Services.AddFreeRepository();

// UnitOfWorkManager Scoped
builder.Services.AddScoped<UnitOfWorkManager>();
```

### 同时使用 IFreeSql 和 DbContext

```csharp
// 两者并存，根据场景选择
private readonly IFreeSql _freesql;      // 细粒度操作、批量删除
private readonly MyContext _context;      // EF Core 风格、SaveChanges
```

## 来源

- `README.md`：入门文档、FreeSqlBuilder API
- `ifreesql-context.md`：IFreeSql 和 DbContext 并存
- `db-context.md`：DbContext 使用、合并机制、联级保存
- `repository.md`：仓储 API、对比更新、登录信息
- `unit-of-work.md`：UnitOfWork 接口、外部事务
- `unitofwork-manager.md`：事务传播、TransactionalAttribute
- `performance.md`：性能测试数据
