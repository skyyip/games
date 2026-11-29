// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4bd30a6ea420.js');self.addEventListener('install',()=>self.skipWaiting());