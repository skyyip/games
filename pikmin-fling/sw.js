// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-477621bdf619.js');self.addEventListener('install',()=>self.skipWaiting());