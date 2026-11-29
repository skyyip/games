// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3685f6fb9d10.js');self.addEventListener('install',()=>self.skipWaiting());