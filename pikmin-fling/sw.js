// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9387d8177f9c.js');self.addEventListener('install',()=>self.skipWaiting());