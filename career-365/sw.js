// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-50e1c81922ff.js');self.addEventListener('install',()=>self.skipWaiting());