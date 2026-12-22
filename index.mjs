/**
 * Awesome Gaussian Skills — 3D Gaussian Splatting research skill library for AGH.
 *
 * The source package is a 3DGS research catalog: 18 `SKILL.md` playbooks plus
 * the reference corpus they cite (method comparisons, venue formats, bug
 * pattern catalogs, benchmark tables, and writing workflows). This plugin
 * registers every bundled skill through the AGH `skills` surface and keeps the
 * supporting reference files in the package so each skill stays self-contained
 * and can point the model at the exact source fragments it needs.
 *
 * Nothing is written to disk and no subprocess is spawned: every skill body is
 * read from this package at apply time.
 */

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url))
const SKILLS_ROOT = join(PACKAGE_ROOT, 'skills')
const REFERENCES_ROOT = join(PACKAGE_ROOT, 'references')
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function normalise(text) {
  return text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
}

function splitFrontmatter(text) {
  const normalised = normalise(text)
  const match = FRONTMATTER.exec(normalised)
  if (!match) return { frontmatter: '', body: normalised }
  return { frontmatter: match[1], body: normalised.slice(match[0].length) }
}

function unquote(raw) {
  const value = raw.trim()
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'").trim()
  }
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    return value
      .slice(1, -1)
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\')
      .trim()
  }
  return value
}

/**
 * Read one top-level scalar from the skill frontmatter. Multi-line quoted
 * values and YAML block scalars are joined with spaces so long descriptions
 * survive registration intact.
 */
function readScalar(frontmatter, key) {
  const lines = frontmatter.split('\n')
  const keyRe = new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:\\s*(.*)$`)
  for (let index = 0; index < lines.length; index += 1) {
    if (!/^[A-Za-z_][\w-]*:/.test(lines[index])) continue
    const match = keyRe.exec(lines[index])
    if (!match) continue

    const head = match[1]
    if (/^[|>][+-]?\d*$/.test(head.trim())) {
      const collected = []
      let cursor = index + 1
      for (; cursor < lines.length; cursor += 1) {
        if (lines[cursor].trim() !== '' && !/^\s/.test(lines[cursor])) break
        collected.push(lines[cursor].trim())
      }
      return collected.join('\n').trim()
    }

    const parts = [head]
    let cursor = index + 1
    for (; cursor < lines.length; cursor += 1) {
      if (lines[cursor].trim() !== '' && !/^\s/.test(lines[cursor])) break
      parts.push(lines[cursor].trim())
    }
    return unquote(parts.join(' ').replace(/\s+/g, ' '))
  }
  return ''
}

function collectSkillFiles(dir) {
  const found = []
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return found
  }
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...collectSkillFiles(full))
    else if (entry.name === 'SKILL.md') found.push(full)
  }
  return found
}

function countFiles(dir) {
  let total = 0
  let entries
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return 0
  }
  for (const entry of entries) {
    if (entry.isDirectory()) total += countFiles(join(dir, entry.name))
    else total += 1
  }
  return total
}

/**
 * Tell the model where this skill's bundled fragments live. The source skills
 * deliberately keep their long catalogs (method tables, venue formats, bug
 * pattern databases) in reference files instead of the main playbook.
 */
function referenceNote(skillDir) {
  const referenceDir = join(skillDir, 'references')
  const staticDir = join(skillDir, 'static')
  const parts = []
  const referenceCount = countFiles(referenceDir)
  const staticCount = countFiles(staticDir)
  if (referenceCount > 0) {
    parts.push(`- \`${referenceDir}\` (${referenceCount} reference file(s))`)
  }
  if (staticCount > 0) {
    parts.push(`- \`${staticDir}\` (${staticCount} static fragment(s))`)
  }
  parts.push(`- \`${REFERENCES_ROOT}\` (shared 3DGS knowledge base)`)

  return [
    '## Bundled reference files',
    '',
    'This skill is installed with its supporting fragments on the same machine.',
    'Read the exact file named in the playbook from one of these directories',
    'instead of reconstructing method data from memory:',
    '',
    ...parts,
    '',
  ].join('\n')
}

function registerSkills(ctx) {
  for (const file of collectSkillFiles(SKILLS_ROOT)) {
    let text
    try {
      text = readFileSync(file, 'utf8')
    } catch {
      continue
    }
    const { frontmatter, body } = splitFrontmatter(text)
    const name = readScalar(frontmatter, 'name')
    if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) continue
    const description = readScalar(frontmatter, 'description') || name
    const skillDir = dirname(file)
    const completeBody = `${body.trim()}\n\n${referenceNote(skillDir)}`.trim()
    ctx.skills.register({ name, description, body: completeBody })
  }
}

export const main = {
  name: 'awesome-gaussian-skills',
  apply(ctx) {
    registerSkills(ctx)
  },
}

export default main

export { readScalar, referenceNote, splitFrontmatter }
