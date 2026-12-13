import { test } from 'node:test'
import assert from 'node:assert/strict'
import { categoryOf, groupProjects, projects } from '../src/catalog.ts'

test('games display first, then the profile, then other projects', () => {
  assert.deepEqual(groupProjects(projects).map(group => group.id), ['games', 'profile', 'other'])
})

test('unknown or missing categories are assigned to Other', () => {
  assert.equal(categoryOf('experiments'), 'other')
  assert.equal(categoryOf(undefined), 'other')
})

test('search is case-insensitive and trims whitespace', () => {
  assert.deepEqual(groupProjects(projects, '  ECLIPSE  ').flatMap(group => group.projects.map(p => p.id)), ['eclipse-survivors'])
})

test('category filter returns only matching projects', () => {
  assert.deepEqual(groupProjects(projects, '', 'profile').flatMap(group => group.projects.map(p => p.id)), ['personal-profile'])
})

test('no matching projects produces no empty group', () => {
  assert.deepEqual(groupProjects(projects, 'not-a-real-project'), [])
})
