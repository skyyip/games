// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-37d374fbe4df.js');self.addEventListener('install',()=>self.skipWaiting());