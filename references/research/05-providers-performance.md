# FreeSql 数据库提供者与性能

## 数据库提供者清单

| Package | 数据库 | 特殊说明 |
|---------|--------|---------|
| FreeSql.Provider.MySql | MySql (MySql.Data) | Oracle 官方驱动 |
| FreeSql.Provider.MySqlConnector | MySql (MySqlConnector) | **推荐**，支持 BulkCopy |
| FreeSql.Provider.PostgreSQL | PostgreSQL 9.5+ | 支持 PgCopy |
| FreeSql.Provider.SqlServer | SqlServer 2005+ | 支持 SqlBulkCopy |
| FreeSql.Provider.Sqlite | Sqlite (System.Data.SQLite) | |
| FreeSql.Provider.SqliteCore | Sqlite (Microsoft.Data.Sqlite) | 需安装 bundle |
| FreeSql.Provider.Oracle | Oracle | |
| FreeSql.Provider.ClickHouse | ClickHouse | |
| FreeSql.Provider.DuckDB | DuckDB | |
| FreeSql.Provider.TDengine | TDengine | |
| FreeSql.Provider.QuestDb | QuestDb | |
| FreeSql.Provider.Firebird | Firebird | |
| FreeSql.Provider.MsAccess | MsAccess | |
| FreeSql.Provider.Dameng | 达梦 | 支持 DmBulkCopy |
| FreeSql.Provider.ShenTong | 神通 | |
| FreeSql.Provider.KingbaseES | 人大金仓 | 支持 KdbCopy |
| FreeSql.Provider.GBase | 南大通用 GBase | |
| FreeSql.Provider.Xugu | 虚谷 | |
| FreeSql.Provider.Odbc | ODBC | 通用 |
| FreeSql.Provider.Custom | 自定义 | 支持 PolarDB, OpenGuass 等 |

## 连接字符串示例

| 数据库 | 连接字符串 |
|--------|-----------|
| MySql | `Data Source=127.0.0.1;Port=3306;User ID=root;Password=root;Initial Catalog=cccddd;Charset=utf8mb4;SslMode=none;Min pool size=1` |
| PostgreSQL | `Host=192.168.164.10;Port=5432;Username=postgres;Password=123456;Database=tedb;ArrayNullabilityMode=Always;Pooling=true;Minimum Pool Size=1` |
| SqlServer | `Data Source=.;User Id=sa;Password=123456;Initial Catalog=freesqlTest;Encrypt=True;TrustServerCertificate=True;Pooling=true;Min Pool Size=1` |
| Sqlite | `Data Source=\|DataDirectory\|\document.db;Attachs=xxxtb.db;Pooling=true;Min Pool Size=1` |
| 达梦 | `server=127.0.0.1;port=5236;user=2user;password=123456789;database=2user;poolsize=5` |

## BulkCopy 支持矩阵

| 数据库 | 扩展方法 | 插入 18W 行(10字段) |
|--------|---------|-------------------|
| SqlServer | ExecuteSqlBulkCopy | 4,248ms |
| MySqlConnector | ExecuteMySqlBulkCopy | 6,504ms |
| PostgreSQL | ExecutePgCopy | 4,081ms |
| Oracle | ExecuteOracleBulkCopy | - |
| 达梦 | ExecuteDmBulkCopy | - |
| 人大金仓 | ExecuteKdbCopy | - |

对比普通 ExecuteAffrows：
- SqlServer: 47,204ms -> 4,248ms (11x 提升)
- MySql: 11,171ms -> 6,504ms (1.7x 提升)
- PostgreSQL: 9,786ms -> 4,081ms (2.4x 提升)

## 性能对比（vs Dapper）

查询 131072 条记录：
- Dapper.Query<Class>: 623ms
- FreeSql.ToList: 622ms
- FreeSql.Query<Class>: 647ms

> FreeSql 以微小的性能差距输了，原因是支持了更多的类型

## 跨数据库注意事项

1. **InsertOrUpdate 实现差异**：各数据库使用不同特性（on duplicate key update / merge into / replace into）
2. **自增回填**：SqlServer/PostgreSQL 支持 output inserted，其他数据库可能逐条执行
3. **连接池**：`UseAdoConnectionPool(true)` 远程访问建议开启
4. **Sqlite 跨库**：`attachs` 参数支持跨库操作（FreeSql 独有）
5. **SqlServer 跨库**：`db2.dbo.tablename` 方式

## 来源

- `README.md`：数据库提供者清单、连接字符串
- `performance.md`：性能测试数据
- `insert.md`：BulkCopy 方法
- `freesql-provider-*.md`：各数据库特殊配置
