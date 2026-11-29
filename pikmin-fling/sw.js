// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0384ddf8518b.js');self.addEventListener('install',()=>self.skipWaiting());