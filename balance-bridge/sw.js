// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-228ae709732c.js');self.addEventListener('install',()=>self.skipWaiting());