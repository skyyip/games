// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-78bb47841153.js');self.addEventListener('install',()=>self.skipWaiting());