# StockPilot · A 股市场复盘

[English](README.md) · [数据格式](docs/data.md) · [参与开发](CONTRIBUTING.md) · [MIT 许可](LICENSE)

StockPilot 可以在本地回看板块主线、涨停梯队、资金、新高、成交额和涨跌分布。内置 30 期、24 个虚构标的。无需配置账号、数据库或行情接口。

![使用虚构样本的复盘页](docs/dashboard.png)

## 启动

使用 Node.js 22.12 及以上的 22.x 版本或更新的长期支持版本。

```sh
npm ci --ignore-scripts
npm run dev
```

打开终端显示的本地地址。也可以执行 `docker compose up --build`，访问 [本地预览](http://localhost:4173/)。使用 `docker compose down` 停止容器。

## 复盘一次

1. 切换复盘日期，查看当时的市场广度、板块与涨停梯队。图表和历史对比只使用截至所选日期的数据。
2. 点击黄色表格里的板块或标的，跳到样本明细，核对涨幅、换手率与成交额。
3. 在「历史样本对比」里选择首板、连板、百日新高或炸板，查看这组标的下一期的平均表现和匹配覆盖情况。
4. 记录判断、错误和下期观察项。导出的文本包含当期概况、板块、梯队、短线表现、历史对比和笔记。
5. 在页尾下载示例 JSON，按[字段约定](docs/data.md)准备自己的数据，在页首导入。

每期以当期入选标的为样本，按代码匹配下一期记录，先算当期匹配样本的等权均值，再对有效期等权平均。基准使用相同有效期的全体可匹配标的。缺失值不补零，样本缺失可能造成偏差。未计入交易成本或可成交性，仅作研究与教学。

## 本地数据与开发

导入和笔记仅保存在当前页面内存。换数据集或刷新前请先导出要保留的笔记。应用不接入交易、统计分析或远程行情服务。依赖安装与镜像构建需要访问公共软件源。

执行 `npm test` 运行测试，`npm run build` 生成静态文件，`npm run preview` 预览构建结果。可参考[辅助维护示例](docs/agents.md)和[安全说明](SECURITY.md)。仅导入有权使用的数据。

## 项目沿革

StockPilot 于 2026 年 12 月 14 日首次公开发布。[历史档案](https://github.com/Winter-Yang/StockPilot/commits/78227a59a3d6d299187da12aac5105287328e1a5/)收录了前身私有项目中经筛选的 36 条提交，覆盖 2025 年 3 月至 2026 年 12 月。历史时间反映早期开发进度，公开维护从 [v0.1.0](https://github.com/Winter-Yang/StockPilot/releases/tag/v0.1.0) 开始。

可以查看[板块角色排序](https://github.com/Winter-Yang/StockPilot/commit/75c7dddb7567dbdaa259bb149c565dfcedd81cef)、[空数据回归测试](https://github.com/Winter-Yang/StockPilot/commit/cbeb3965bde59f74e417844da959aba81e9d2088)、[市场广度统计](https://github.com/Winter-Yang/StockPilot/commit/ae3b275192077886b32070f14559be438c13cabf)和[涨停梯队表格](https://github.com/Winter-Yang/StockPilot/commit/78227a59a3d6d299187da12aac5105287328e1a5)的演变。[历史快照](https://github.com/Winter-Yang/StockPilot/tree/78227a59a3d6d299187da12aac5105287328e1a5)只保留部分源码、图表函数和样式。运行完整应用请使用主分支。

迁入的提交保留原始时间，提交摘要按保留下来的改动重新生成，私人身份使用别名。同一个人可能对应多个别名。私有项目的评审、Issue 和 PR 记录未迁入。
