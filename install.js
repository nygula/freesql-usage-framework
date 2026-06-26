#!/usr/bin/env node
// -*- coding: utf-8 -*-
/**
 * FreeSql Usage Framework Skill Installer for Claude Code
 *
 * 安装逻辑：
 * 1. 确定用户主目录（兼容 Windows / macOS / Linux）
 * 2. 将当前包中的 SKILL.md、scripts/、references/ 复制到 ~/.claude/skills/freesql-usage-framework/
 * 3. 安装完成后提示用户重启 Claude Code
 *
 * 支持以下使用方式：
 * - npm install -g claude-skill-freesql    (postinstall 自动执行)
 * - npx claude-skill-freesql               (手动执行)
 * - npx install-freesql-skill              (别名)
 */

const fs = require('fs');
const path = require('path');

function getUserHome() {
  const home = process.env.HOME || process.env.USERPROFILE;
  if (!home) {
    throw new Error('无法确定用户主目录，请设置 HOME 或 USERPROFILE 环境变量');
  }
  return home;
}

function getTargetDir() {
  return path.join(getUserHome(), '.claude', 'skills', 'freesql-usage-framework');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest, options = {}) {
  const { exclude = [] } = options;
  if (!fs.existsSync(src)) {
    return;
  }
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (exclude.includes(entry.name)) {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath, options);
    } else {
      copyFile(srcPath, destPath);
    }
  }
}

function install() {
  const sourceDir = __dirname;
  const targetDir = getTargetDir();

  console.log(`\n📦 安装 FreeSql Usage Framework Skill`);
  console.log(`   目标目录: ${targetDir}\n`);

  ensureDir(targetDir);

  // 1. 复制核心文件
  const coreFiles = ['SKILL.md'];
  for (const file of coreFiles) {
    const src = path.join(sourceDir, file);
    const dest = path.join(targetDir, file);
    if (fs.existsSync(src)) {
      copyFile(src, dest);
      console.log(`   ✓ ${file}`);
    } else {
      console.warn(`   ⚠ 跳过缺失文件: ${file}`);
    }
  }

  // 2. 复制目录
  const dirs = ['scripts', 'references'];
  for (const dir of dirs) {
    const src = path.join(sourceDir, dir);
    const dest = path.join(targetDir, dir);
    if (fs.existsSync(src)) {
      // 不复制原始 HTML docs，减少体积；保留 markdown 版本和研究文件
      const options = dir === 'references' ? { exclude: ['sources'] } : {};
      copyDir(src, dest, options);
      console.log(`   ✓ ${dir}/`);
    }
  }

  console.log('\n✅ 安装完成');
  console.log('   请重启 Claude Code，或等待其自动刷新 Skill 列表。');
  console.log('   激活方式：输入 /freesql-usage-framework 或询问 FreeSql 相关问题。\n');
}

try {
  install();
} catch (error) {
  console.error('\n❌ 安装失败:', error.message);
  process.exit(1);
}
