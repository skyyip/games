// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5cbc7936fbef.js');self.addEventListener('install',()=>self.skipWaiting());