# Awesome Gaussian Skills for AGH

3D Gaussian Splatting（3DGS）科研技能库。本插件把原项目中的 18 个 `SKILL.md` 剧本注册为 AGH 技能，并随包携带这些剧本引用的方法对比表、期刊格式规范、Bug 模式库、基准数据与写作流程参考文件，供模型在处理 3DGS 相关任务时按需加载。

## 包含的技能

| 技能 | 用途 |
| --- | --- |
| `3dgs-method-compare` | 按 11 个维度比较 3DGS 方法，输出对比表 |
| `3dgs-paper-reader` | 阅读并结构化总结 3DGS / NeRF 论文 |
| `3dgs-experiment-planner` | 设计数据集、基线、指标与消融实验矩阵 |
| `3dgs-training-debugger` | 诊断 NaN、OOM、发散、漂浮物等训练故障 |
| `3dgs-code-reviewer` | 审查 CUDA、渲染管线、训练循环与迁移代码 |
| `3dgs-compression-deploy` | 量化、剪枝、流式传输与 Web/移动端部署 |
| `3dgs-engineering-guide` | 从研究到生产的工程栈与行业落地指南 |
| `3dgs-visualizer` | 生成雷达图、对比表与方法时间线 |
| `3dgs-spatial-agent` | 场景级空间推理、部件结构与材质推断 |
| `3dgs-articulated-reasoner` | 铰接物体推理与交互式数字孪生 |
| `3dgs-mcp-renderer` | MCP 渲染管线的接入与参数控制说明 |
| `cad-mesh-3dgs` | CAD、Mesh 与 3DGS 的相互转换 |
| `nerf-to-3dgs-migrator` | 将 NeRF 方法迁移到 3DGS |
| `cg-paper-writing` | 图形学论文全流程写作与投稿格式审计 |
| `research-expert-team` | 选题评估、实验设计、模拟审稿与论文润色 |
| `ontology` | 3D 场景本体、场景图与知识表示 |
| `super-agent` | 多智能体架构设计与失败诊断 |
| `patent-software-ip` | 中文专利与软件著作权材料生成 |

## 参考文件

每个技能目录下的 `references/` 与 `static/` 保存该剧本点名的长文片段；共享的 3DGS 知识库位于包内 `references/`。技能正文会附带这些文件的安装位置，模型应按需读取原文，而不是凭记忆重建方法数据。

## 安装与使用

```sh
agh plugins add <path-to-packed-tgz> --yes
agh skills list
```

技能由任务描述匹配后加载，无需额外配置、API Key 或后台服务。原仓库另含 Studio 与本地 MCP 渲染服务，本插件只移植可独立运行的技能语料；涉及 MCP 渲染的技能会说明需要用户自行运行对应服务。

## 来源与许可

- 上游项目：<https://github.com/jaccen/Awesome-Gaussian-Skills>
- 许可证：Apache-2.0（见 `LICENSE`）
- 技能与参考文件版权归原作者所有；本插件仅做 AGH 技能注册适配。
