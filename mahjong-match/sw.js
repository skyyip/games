// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-feec395fc58c.js');self.addEventListener('install',()=>self.skipWaiting());