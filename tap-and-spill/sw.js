// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-03f51222074a.js');self.addEventListener('install',()=>self.skipWaiting());