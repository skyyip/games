// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3e95ed12fa6f.js');self.addEventListener('install',()=>self.skipWaiting());