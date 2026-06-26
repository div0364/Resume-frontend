const PREFIX = 'resumeApp_versions_'

function getKey(userId) {
  return PREFIX + userId
}

export function getVersions(userId) {
  try {
    return JSON.parse(localStorage.getItem(getKey(userId)) || '[]')
  } catch {
    return []
  }
}

export function saveVersion(userId, versionData) {
  const versions = getVersions(userId)
  const entry = {
    id: Date.now().toString(),
    uploadedAt: new Date().toISOString(),
    ...versionData,
  }
  versions.push(entry)
  localStorage.setItem(getKey(userId), JSON.stringify(versions))
  return entry
}

export function deleteVersion(userId, versionId) {
  const versions = getVersions(userId).filter((v) => v.id !== versionId)
  localStorage.setItem(getKey(userId), JSON.stringify(versions))
}

export function clearVersions(userId) {
  localStorage.removeItem(getKey(userId))
}
