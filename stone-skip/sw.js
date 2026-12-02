// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-281da030d1e5.js');self.addEventListener('install',()=>self.skipWaiting());