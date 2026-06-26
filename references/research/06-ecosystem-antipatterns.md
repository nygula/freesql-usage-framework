# FreeSql 生态定位与反模式

## 官方自我定位

> 「功能强大的对象关系映射（O/RM）组件，支持 .NET Core 2.1+、.NET Framework 4.0+」

核心卖点：
- 支持 20+ 数据库（含国产数据库）
- 同时支持 IFreeSql 和 DbContext 两种模式
- 导航属性、级联保存/删除
- 分库分表、多租户
- 低代码/动态操作
- 性能接近 Dapper

## 文档风格 DNA

- **命令式语气**：大量使用「注意」「警告」「禁止」「推荐」
- **重复强调**：重要警告重复 3 次（如 UseAutoSyncStructure）
- **代码优先**：每个功能都有完整代码示例
- **对比式**：错误写法 vs 正确写法
- **简洁直接**：不绕弯子，直接给结论

## 核心反模式

### 1. 生产环境使用 UseAutoSyncStructure
- **为什么错**：数据库结构会被随意修改，可能导致数据丢失
- **正确做法**：只在开发环境使用，生产环境用手工迁移
- **来源**：`README.md`、`code-first.md`

### 2. IFreeSql 不是单例
- **为什么错**：浪费资源、连接池失效
- **正确做法**：`services.AddSingleton<IFreeSql>(fsql)` 或 `static Lazy<IFreeSql>`
- **来源**：`README.md`

### 3. UnitOfWork 范围内使用 fsql
- **为什么错**：操作不在同一个事务中
- **正确做法**：使用 `uow.Orm` 代替 `fsql`
- **来源**：`unit-of-work.md`

### 4. Repository/DbContext 多线程使用
- **为什么错**：多线程不安全，可能导致数据错乱
- **正确做法**：每个线程创建独立实例
- **来源**：`repository.md`、`db-context.md`

### 5. Update/Delete 没有 Where 条件
- **为什么错**：可能误操作全表数据
- **正确做法**：FreeSql 默认不执行无条件操作，如需全表操作显式 `.Where(a => true)`
- **来源**：`update.md`、`delete.md`

### 6. 导航属性配置错误
- **为什么错**：Navigate 设置的是类属性名，不是表字段名
- **正确做法**：`[Navigate(nameof(GroupId))]` 而非 `[Navigate("group_id")]`
- **来源**：`navigate-attribute.md`

### 7. Repository 更新时 Column 设置 ServerTime
- **为什么错**：可能导致无法修改字段
- **正确做法**：使用 Repository 更新时不要在 Column 特性中指定 ServerTime
- **来源**：`repository.md`

### 8. 分表实体使用延时加载
- **为什么错**：延时加载在分表场景下不可用
- **正确做法**：分表场景禁用延时加载
- **来源**：`sharding.md`

### 9. 乐观锁用于非 SetSource 更新
- **为什么错**：乐观锁只对 SetSource 更新有效
- **正确做法**：使用 SetSource 方式更新实体
- **来源**：`update.md`

### 10. 外部事务桥接后直接 Commit
- **为什么错**：物理事务由最外层控制
- **正确做法**：`uow.Commit()` 只触发事件，真正的提交由 `tran.Commit()` 控制
- **来源**：`unit-of-work.md`

## 常见踩坑点

1. **连接池超时**：检查 `UseAdoConnectionPool` 配置
2. **自增回填失败**：SqlServer/PostgreSQL 支持 output inserted，其他数据库可能逐条执行
3. **导航属性首次失败**：复杂引用关系可能导致首次使用失败，解决办法是预热
4. **decimal 精度不足**：默认 decimal(10,2)，可通过 AOP 或 Column 特性修改
5. **Enum 映射**：MySql 默认映射为 Enum 类型，可通过 AOP 映射为 int

## 生态项目

- **FreeSql.DbContext**：EF Core 风格使用
- **FreeSql.Repository**：通用仓储层
- **FreeSql.Cloud**：跨数据库/多租户/分布式事务
- **FreeSql.Extensions.ZeroEntity**：无实体类型 CRUD（低代码/AOT）
- **FreeSql.AdminLTE**：后台管理 UI
- **FreeIM**：即时通讯
- **FreeRedis**：Redis 客户端
- **FreeScheduler**：任务调度

## 来源

- `README.md`：官方定位、入门文档
- `ifreesql-context.md`：IFreeSql 和 DbContext 并存
- `repository.md`：仓储踩坑
- `unit-of-work.md`：事务踩坑
- `sharding.md`：分表限制
- `aop.md`：AOP 事件
- `extra/`：扩展文档、常见问题
