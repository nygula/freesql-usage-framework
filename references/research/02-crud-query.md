# FreeSql CRUD 与查询

## 查询核心 API

### 单表查询
```csharp
fsql.Select<Topic>().Where(a => a.Id == 10).ToList();
```

### 多表查询（Join）
```csharp
// 方式1：泛型参数
fsql.Select<Topic, Category, CategoryType>()
    .LeftJoin((a,b,c) => a.CategoryId == b.Id)
    .LeftJoin((a,b,c) => b.ParentId == c.Id)
    .Where((a,b,c) => c.Id > 0)
    .ToList((a,b,c) => new { a,b,c });

// 方式2：导航属性 Join
fsql.Select<Topic>()
    .LeftJoin(a => a.Category.Id == a.CategoryId)
    .Where(a => a.Category.Parent.Id > 0)
    .ToList();
```

### 分页查询
```csharp
var list = fsql.Select<Topic>()
    .Where(a => a.Id > 10)
    .Count(out var total)
    .Page(1, 20)
    .ToList();
```

### 嵌套查询（WithTempQuery）
```csharp
fsql.Select<User1>()
    .WithTempQuery(a => new {
        item = a,
        rownum = SqlExt.RowNumber().Over().PartitionBy(a.Nickname).OrderBy(a.Id).ToValue()
    })
    .Where(a => a.rownum == 1)
    .ToList();
```

### 动态过滤（WhereDynamicFilter）
```csharp
DynamicFilterInfo dyfilter = JsonConvert.DeserializeObject<DynamicFilterInfo>(json);
fsql.Select<Region>().WhereDynamicFilter(dyfilter).ToList();
```

## Lambda 表达式函数

| 说明 | Lambda 表达式 | SQL |
|------|--------------|-----|
| in | `Where(a => new [] { 1,2,3 }.Contains(a.Id))` | `[Id] in (1,2,3)` |
| like '%xxx%' | `Where(a => a.Title.Contains("xxx"))` | `[Title] like '%xxx%'` |
| like 'xxx%' | `Where(a => a.Title.StartsWith("xxx"))` | `[Title] like 'xxx%'` |
| 日期范围 | `Where(a => a.Time.Between(time1, time2))` | `[Time] between @time1 and @time2` |

## 插入

### 批量插入
```csharp
var t2 = fsql.Insert(items).ExecuteAffrows();
// 建议关闭参数化：.NoneParameter()
```

### 内部分批规则
| 数据库 | 数量 | 参数量 |
|--------|------|--------|
| MySql | 5000 | 3000 |
| PostgreSQL | 5000 | 3000 |
| SqlServer | 1000 | 2100 |
| Oracle | 500 | 999 |
| Sqlite | 5000 | 999 |

### 高性能 BulkCopy
- SqlServer: `ExecuteSqlBulkCopy`
- MySqlConnector: `ExecuteMySqlBulkCopy`
- PostgreSQL: `ExecutePgCopy`
- 达梦: `ExecuteDmBulkCopy`
- 人大金仓: `ExecuteKdbCopy`

## 更新

### 安全机制
- **没有条件不执行更新**：避免误更新全表数据
- 更新全表：`fsql.Update<T>().Where(a => true).Set(...).ExecuteAffrows()`

### 乐观锁
```csharp
[Column(IsVersion = true)]
public long Version { get; set; }
```

## 删除

### 安全机制
- **没有条件不执行删除**：避免误删除全表数据

### 高级删除（ISelect.ToDelete）
```csharp
fsql.Select<T1>().Where(a => a.Options.xxx == 1).ToDelete().ExecuteAffrows();
```

## InsertOrUpdate

利用数据库特性实现：
- MySql: `on duplicate key update`
- PostgreSQL: `on conflict do update`
- SqlServer/Oracle: `merge into`
- Sqlite: `replace into`

## 来源

- `select.md`、`select-single-table.md`、`select-multi-table.md`
- `select-include.md`、`select-group-by.md`、`select-return-data.md`
- `insert.md`、`update.md`、`delete.md`
- `insert-or-update.md`、`paging.md`、`withtempquery.md`
