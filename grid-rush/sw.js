// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-170468835eab.js');self.addEventListener('install',()=>self.skipWaiting());