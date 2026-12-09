> 零配置的可视化定时任务监控面板。单二进制部署，自动捕获脚本退出码与 stderr 摘要。

## 解决的问题

`crontab` 很好用，但它有一个致命缺点：**失败是静默的**。脚本挂了几天才被发现的情况，相信每个运维都经历过。

TinyCron 的目标是用最小的成本，让所有定时任务“看得见”。

## 特性

- 单二进制，无数据库依赖（内置 SQLite）；
- 自动解析现有 `crontab`，无需迁移；
- 记录每次执行的退出码、耗时与 `stderr` 摘要；
- 支持 Webhook / 邮件告警，并可设置**静默窗口**避免告警风暴。

## 快速开始

```bash
curl -fsSL https://example.com/tinycron/install.sh | sh
tinycron serve --port 8080
```

然后把原有的任务包一层即可：

```cron
*/5 * * * * tinycron run --name backup -- /opt/scripts/backup.sh
```

## 面板预览

面板首页是一张“心跳图”：每个格子代表一次执行，绿色表示成功，红色表示失败，灰色表示未按时执行。

## 配置告警

```toml
[alert.webhook]
url = "https://hooks.example.com/xxx"
on = ["failure", "missed"]
quiet = "23:00-07:00"
```

## 许可证

Apache-2.0
