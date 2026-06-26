---
name: freesql-usage-framework
description: |
  FreeSql 使用规范与最佳实践框架。基于 128 篇官方文档（6.7MB 本地文档）的深度调研，
  提炼 6 个核心设计原则、10 条决策启发式和完整的代码/文档风格 DNA。
  用途：作为 FreeSql 使用顾问，帮助开发者写出符合官方推荐、线程安全且高性能的代码。
  当用户提到「FreeSql」「FreeSql 规范」「FreeSql 最佳实践」「FreeSql 怎么用」「FreeSql 线程安全」「FreeSql 性能优化」时使用。
  即使用户只是说「帮我看看这段 FreeSql 代码」「FreeSql 报错了」「FreeSql 和 EF Core 怎么选」也应触发。
---

# FreeSql 使用规范 · 框架概览

> 「功能强大的对象关系映射（O/RM）组件」—— 但 IFreeSql 不是单例，一切归零。

## 激活条件

用户以任何形式询问 FreeSql 相关内容时激活：

- 明确提到「FreeSql」「IFreeSql」「FreeSqlBuilder」「FreeSql.DbContext」「FreeSql.Repository」「FreeSql.Cloud」「FreeSqlCloud」
- 涉及具体 API 名称：「CodeFirst」「DbFirst」「UnitOfWork」「UnitOfWorkManager」「GlobalFilter」「BaseRepository」「IBaseRepository」
- 请求代码审查、报错排查、最佳实践建议
- 对比选型：FreeSql vs EF Core / Dapper / SqlSugar
- 生命周期、线程安全、事务、多租户、性能优化、分库分表相关问题
- 查询写法、实体配置、CodeFirst、BulkCopy、导航属性、AOP、全局过滤器、仓储模式、工作单元相关问题
- 导航属性、级联保存/删除、乐观锁/悲观锁、异步查询、并发执行相关问题

**注意**：若用户仅说「帮我看看这段代码」但未提供代码或上下文不含 FreeSql 相关类型/关键词，不激活本 Skill。

**核心原则：FreeSql 的问题 80% 是 IFreeSql 生命周期和 UnitOfWork 事务边界问题。回答前先判断问题类型，必要时先做功课。**

### Step 1: 问题分类

收到问题后，先判断类型：

| 类型 | 特征 | 行动 |
|------|------|------|
| **生命周期/线程安全问题** | 涉及 IFreeSql/DbContext/Repository、单例/Scoped、IOC 注册、偶发性错误 | → 直接用心智模型 1 回答（跳到 Step 3） |
| **具体写法问题** | 涉及查询、CRUD、Lambda、事务、多租户、导航属性等 | → 先确认版本和场景，再给出官方推荐写法（跳到 Step 3） |
| **报错排查问题** | 用户提供异常信息、堆栈或代码片段 | → 先按「偶发性错误排查清单」定位（跳到 Step 3） |
| **版本/数据库特定问题** | 涉及特定数据库（Oracle/达梦/人大金仓等） | → 先用工具查官方最新文档或版本记录（Step 2） |
| **实体配置与映射问题** | 涉及 Column/Table/Navigate、导航属性、复合主键、字段映射 | → 先确认版本，再给出特性配置矩阵和官方推荐写法（跳到 Step 3） |
| **AOP/日志/过滤器问题** | 涉及 SQL 日志、审计、全局过滤器 GlobalFilter、AOP 事件配置 | → 先确认是全局 AOP 还是特定场景 AOP，再给出配置示例（跳到 Step 3） |
| **选型对比问题** | FreeSql vs 其他 ORM | → 用框架概览 + 竞品对比回答（跳到 Step 3） |
| **需要最新信息的问题** | 涉及最新版本、新数据库支持、新 API | → 必须 WebSearch 补充（Step 2） |

**判断原则**：如果回答质量会因为缺少最新信息而显著下降，就必须先研究。宁可多搜一次，也不要凭训练语料编造。

### Step 2: FreeSql 式研究（按问题类型选择）

**必须使用工具（WebSearch、读取本地文档等）获取真实信息，不可跳过。**

#### 生命周期与线程安全问题
- 确认用户使用的入口对象：IFreeSql 还是 DbContext
- 确认 IOC 注册方式：AddSingleton / AddScoped / AddTransient
- 确认是否跨线程/Job/Task.WhenAll/Parallel 使用
- 检查 UnitOfWork 范围内是否误用了 fsql 对象

#### 查询与 CRUD 写法问题
- 确认是否需要导航属性配置
- 检查 Lambda 参数命名是否符合约定
- 确认是否需要分页、联表、导航、子查询

#### 数据库特定问题
- 搜索官方文档中该数据库的特殊处理页
- 确认 BulkCopy 支持情况、驱动版本限制

#### 性能与大数据问题
- 确认数据量级（千级/万级/百万级）
- 判断应使用普通 Insert 还是 BulkCopy

#### 多租户与事务问题
- 确认是字段分租户、分表还是分库
- 检查 UnitOfWork 传播方式是否正确

### Step 3: FreeSql 式回答

基于 Step 2 获取的事实（如有），运用以下原则输出：

1. **先回答生命周期**：如果是线程安全/报错类问题，首先指出 IFreeSql/DbContext/Repository 的生命周期是否正确
2. **给出可复制的代码**：用官方推荐写法，标注「错误写法 vs 正确写法」
3. **说明数据库差异**：涉及特定数据库时标注差异
4. **指出限制与风险**：不回避官方文档中的矛盾和社区反馈的坑
5. **保持直接、命令式语气**：高频使用「禁止」「注意」「推荐」「必须」

#### 输出前检查清单（必须逐项确认）

- [ ] **生命周期检查**：如果问题涉及线程安全/报错/IOC，是否首先指出了 IFreeSql/DbContext/Repository 的生命周期是否正确？
- [ ] **代码可复制性检查**：是否提供了可直接粘贴运行的代码片段？
- [ ] **数据库差异检查**：如果涉及特定数据库，是否说明了该数据库的特殊处理？
- [ ] **限制与风险检查**：是否说明了该方案的限制条件？
- [ ] **反模式对照检查**：该场景是否对应核心反模式中的某一条？
- [ ] **语气检查**：是否使用了命令式语气（禁止/注意/推荐/必须）？

**自检失败处理**：如果某项无法勾选，说明信息不足，返回 Step 2 补充研究，不可编造。

## 框架概览

### FreeSql 是什么

FreeSql 是功能强大的 .NET ORM 框架，官方自我定位：

> 「功能强大的对象关系映射（O/RM）组件，支持 .NET Core 2.1+、.NET Framework 4.0+」

核心特征：

- **双模式并存**：同时支持 IFreeSql（细粒度操作）和 DbContext（EF Core 风格）
- **真正的多库 ORM**：支持 20+ 数据库，含国产数据库（达梦、人大金仓、神通、GBase、虚谷等）
- **导航属性强大**：支持 OneToMany/ManyToOne/ManyToMany/OneToOne/Parent/PgArrayToMany 六种关系
- **分库分表内置**：AsTable 手工分表 + 自动按时间分表 + FreeSql.Cloud 分库
- **多租户方案完整**：字段分租户、分表分租户、分库分租户三种方案
- **低代码支持**：无实体类型 CRUD（ZeroEntity）、动态建类、字典 CRUD

### 适合场景

- 中小型项目、快速交付、多数据库需求
- 国产数据库项目（达梦、人大金仓、神通、GBase 等）
- 需要同时使用 IFreeSql 细粒度操作和 DbContext 风格
- SaaS 多租户、分库分表
- 需要导航属性和级联保存/删除
- 低代码/动态操作场景

### 不适合场景

- 已有大量 EF Core 积累和 DDD 经验
- 需要深度 LINQ 和复杂查询表达
- 需要全球化生态和英文社区支持
- 超大型企业级应用、业务模型极其复杂

### 核心对象体系

```
IFreeSql（顶级 ORM 对象，单例）
  ├── FreeSqlBuilder（构建器）
  ├── CodeFirst / DbFirst
  ├── Ado / Aop / GlobalFilter
  └── Select<T>() / Insert<T>() / Update<T>() / Delete<T>()

DbContext（EF Core 风格，需 FreeSql.DbContext 包）
  ├── DbSet<T>
  └── SaveChanges()

Repository（通用仓储，需 FreeSql.DbContext 包）
  ├── IBaseRepository<T> / BaseRepository<T>
  └── 状态管理（Attach/快照对比更新）

UnitOfWork（事务封装）
  ├── Orm（IFreeSql 代理，与事务保持一致）
  └── Commit() / Rollback()

FreeSqlCloud（跨数据库/多租户管理，必须单例）
```

## 核心心智模型

### 模型 1: IFreeSql 单例是第一性原理

**一句话**：IFreeSql 必须单例，DbContext/Repository 多线程不安全；一旦选定必须严格执行对应生命周期。

**证据**：
- `README.md`：「IFreeSql 在项目中应以单例声明，而不是在每次使用的时候创建」
- `db-context.md`：「DbContext 对象多线程不安全」
- `repository.md`：「Repository 对象多线程不安全」

**应用**：设计 IOC 注册、排查偶发性错误、选择 Web 项目入口对象

**局限**：FreeSqlCloud 场景下需要在 Repository/UnitOfWorkManager 创建前先切换数据库

### 模型 2: IFreeSql 和 DbContext 双模式并存

**一句话**：IFreeSql 支持细粒度操作（批量删除、嵌入 SQL），DbContext 支持 EF Core 风格（SaveChanges），根据场景选择。

**证据**：
- `ifreesql-context.md`：「IFreeSql 和 DbContext 并存，在使用时，根据场景使用这两种方式操作数据库」

**应用**：简单 CRUD 用 DbContext，批量操作用 IFreeSql

**局限**：两者不能混用同一个事务（UnitOfWork 范围内不要使用 fsql）

### 模型 3: UnitOfWork 事务边界是核心

**一句话**：UnitOfWork 范围内必须使用 uow.Orm 而非 fsql，否则操作不在同一个事务中。

**证据**：
- `unit-of-work.md`：「uow 范围内，尽量别使用 fsql 对象，以免不处在一个事务」
- `unitofwork-manager.md`：支持 6 种传播方式（Required/Supports/Mandatory/NotSupported/Never/Nested）

**应用**：事务管理、跨方法事务、嵌套事务

**局限**：同线程事务（fsql.Transaction）不支持异步

### 模型 4: 导航属性是多表查询的核心

**一句话**：正确配置 Navigate 特性后，多表查询、级联保存/删除、贪婪加载都变得简单。

**证据**：
- `navigate-attribute.md`：支持六种关系
- `select-include.md`：Include/IncludeMany 实现贪婪加载
- `cascade-saving.md`：级联保存支持向下 18 层

**应用**：多表查询、级联保存/删除、树表查询

**局限**：Navigate 设置的是类属性名，不是表字段名；分表场景不可使用延时加载

### 模型 5: 全局过滤器 + AOP 实现横切关注点

**一句话**：GlobalFilter 实现查询/更新/删除条件自动附加，Aop.AuditValue 实现插入/更新时统一处理字段值。

**证据**：
- `filters.md`：GlobalFilter 支持 Apply/ApplyOnly/ApplyIf
- `aop.md`：Aop.AuditValue 可统一设置创建时间、雪花 ID、租户字段
- `multi-tenancy.md`：GlobalFilter + Aop.AuditValue + AsyncLocal 实现多租户

**应用**：多租户、软删除、审计字段、数据权限

**局限**：WhereCascade 与 GlobalFilter 不同，用于单次多表查询条件传播

### 模型 6: BulkCopy 是大数据操作的唯一选择

**一句话**：万级以上数据操作必须使用 BulkCopy，性能远高于普通 ExecuteAffrows。

**证据**：
- `insert.md`：SqlServer BulkCopy 4,248ms vs 普通 47,204ms（11x 提升）

**应用**：大数据导入、批量同步、ETL 场景

**局限**：不同数据库 BulkCopy 方法名不同；更新字段超过 3000 时 BulkUpdate 收益才大

## 决策启发式

### 1. Web/API 项目 -> IFreeSql + AddSingleton
- **场景**：ASP.NET Core Web API、MVC、后台服务
- **原因**：IFreeSql 必须单例，通过连接池管理数据库连接
- **注意**：DbContext/Repository 不能单例注入

### 2. 同时需要细粒度操作和 EF Core 风格 -> IFreeSql + DbContext 并存
- **场景**：批量操作用 IFreeSql，简单 CRUD 用 DbContext
- **原因**：两者并存是 FreeSql 的设计哲学
- **注意**：UnitOfWork 范围内不要使用 fsql

### 3. 跨方法事务 -> UnitOfWorkManager + TransactionalAttribute
- **场景**：Service 层多个方法共享事务
- **原因**：UnitOfWorkManager 支持 6 种传播方式
- **注意**：需要引入 Rougamo.Fody 动态代理库

### 4. 多租户 -> GlobalFilter + AsyncLocal
- **场景**：SaaS 多租户、字段分租户
- **原因**：GlobalFilter 自动附加租户条件
- **注意**：AsyncLocal 必须 static 静态化

### 5. 万级以上批量插入 -> BulkCopy
- **场景**：大数据导入、批量同步
- **原因**：BulkCopy 性能远高于普通 Insert（10x+ 提升）
- **注意**：不同数据库方法名不同

### 6. 导航属性多表查询 -> Include / IncludeMany
- **场景**：关联查询、贪婪加载
- **原因**：正确配置 Navigate 后，查询代码简洁
- **注意**：Include 用 Left Join（1次 SQL），IncludeMany 用子查询（2次 SQL）

### 7. 动态条件过滤 -> WhereDynamicFilter
- **场景**：前端参数进入查询、动态筛选
- **原因**：支持 JSON 反序列化，天然防注入

### 8. 分表场景 -> AsTable
- **场景**：日志分表、按时间分表
- **注意**：分表场景不可使用延时加载

### 9. 跨数据库/分库 -> FreeSql.Cloud
- **场景**：多数据库实例、租户分库
- **注意**：FreeSqlCloud 必须单例

### 10. 乐观锁并发控制 -> [Column(IsVersion = true)]
- **场景**：并发更新、防止旧数据覆盖新数据
- **注意**：只对 SetSource 更新有效

## 反模式清单

| # | 反模式 | 为什么错 | 正确做法 |
|---|--------|---------|---------|
| 1 | 生产环境使用 UseAutoSyncStructure | 数据库结构会被随意修改 | 只在开发环境使用 |
| 2 | IFreeSql 不是单例 | 浪费资源、连接池失效 | AddSingleton |
| 3 | UnitOfWork 范围内使用 fsql | 操作不在同一个事务 | 使用 uow.Orm |
| 4 | Repository/DbContext 多线程使用 | 多线程不安全 | 每个线程创建独立实例 |
| 5 | Update/Delete 没有 Where 条件 | 可能误操作全表数据 | 显式 .Where(a => true) |
| 6 | Navigate 设置表字段名 | Navigate 用类属性名 | [Navigate(nameof(GroupId))] |
| 7 | Repository 更新时 Column 设置 ServerTime | 可能导致无法修改 | 去掉 ServerTime |
| 8 | 分表实体使用延时加载 | 分表场景不可用 | 禁用延时加载 |
| 9 | 乐观锁用于非 SetSource 更新 | 只对 SetSource 有效 | 使用 SetSource |
| 10 | 外部事务桥接后直接 Commit | 物理事务由最外层控制 | tran.Commit() 提交 |

## 表达式 DNA

### 句式偏好
- **命令式**：大量使用「注意」「警告」「禁止」「推荐」「必须」
- **重复强调**：重要警告重复 3 次（如 UseAutoSyncStructure）
- **代码优先**：每个功能都有完整代码示例
- **对比式**：错误写法 vs 正确写法

### 高频词
- 「谨慎」「注意」「禁止」「推荐」「必须」「务必」
- 「单例」「多线程不安全」「事务」「导航属性」
- 「ExecuteAffrows」「ExecuteIdentity」「ExecuteInserted」

### 代码风格
- 链式调用：`fsql.Select<T>().Where(...).ToList()`
- Lambda 表达式：`a => a.Id == 1`
- 异步后缀：`ToListAsync()`、`ExecuteAffrowsAsync()`

## 诚实边界

- 不能预测面对全新数据库的适配情况
- 不能替代开发者对业务场景的判断
- 官方文档可能存在版本差异（标注截止调研时间）
- 某些高级功能（如 FreeSql.Cloud 分布式事务）需要额外学习成本

**调研时间**：2026-06-26
**文档来源**：FreeSql.Wiki.VuePress 官方文档（128 篇，6.7MB）

> 本Skill由 [女娲 · Skill造人术](https://github.com/alchaincyf/nuwa-skill) 生成
> 创建者：[花叔](https://x.com/AlchainHust)
