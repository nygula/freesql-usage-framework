# FreeSql 实体配置与映射

## 实体特性（Attribute）

### 表名映射优先级（从小到大）
1. 实体类名
2. Aop: `fsql.Aop.ConfigEntity`
3. FluentApi: `fsql.CodeFirst.ConfigEntity`
4. Attribute: `[Table(Name = "public.tabname")]`
5. AsTable: `fsql.Select<T>().AsTable(...)`

### 主键
```csharp
[Column(IsPrimary = true)]
public int Id { get; set; }
```
- 命名为 `id` 的字段自动成为主键（不区分大小写）
- Guid 主键插入时自动创建有序不重复值

### 自增
```csharp
[Column(IsIdentity = true)]
public int Id { get; set; }
```

### 字段配置
```csharp
[Column(Name = "xxx")]              // 字段名
[Column(DbType = "varchar(128)")]   // 数据库类型
[Column(IsNullable = false)]        // 非空
[Column(Precision = 10, Scale = 2)] // decimal 精度
[Column(IsIgnore = true)]           // 忽略字段
[Column(IsVersion = true)]          // 乐观锁
[Column(MapType = typeof(string))]  // 类型映射
[Column(InsertValueSql = "...")]    // 插入时 SQL 值
[Column(ServerTime = DateTimeKind.Local)] // 服务器时间
[Column(StringLength = 100)]        // 字符串长度
```

### 索引
```csharp
[Index("uk_phone", "Phone", true)]   // 唯一键
[Index("uk_group_index", "Group,Index11", false)]  // 普通索引
```

## 导航属性

### 六种关系
1. **ManyToOne**（多对一）：`[Navigate(nameof(GroupId))]`
2. **OneToMany**（一对多）：`[Navigate(nameof(User.GroupId))]`
3. **ManyToMany**（多对多）：`[Navigate(ManyToMany = typeof(TagSong))]`
4. **OneToOne**（一对一）：两边都用 Navigate 与自身主键关联
5. **Parent**（树形父级）
6. **PgArrayToMany**（PostgreSQL 数组）

### 约定命名（无须指明 Navigate）
- `GroupId` -> `Group` 属性
- `ParentId` -> `Parent` 属性
- `Users` -> User 类型集合

## CodeFirst 迁移

### 官方警告
> 「谨慎、谨慎、谨慎在生产环境中使用 UseAutoSyncStructure」

### 迁移能力
- 创建表：√  添加字段：√  修改类型：√  改名：√
- 删除字段：×（安全考虑）

## 来源

- `entity-attribute.md`、`fluent-api.md`、`code-first.md`
- `db-first.md`、`navigate-attribute.md`、`type-mapping.md`
