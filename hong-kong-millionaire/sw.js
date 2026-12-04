// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1e14d35b8491.js');self.addEventListener('install',()=>self.skipWaiting());