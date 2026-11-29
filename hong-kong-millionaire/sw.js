// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9359a4f39d30.js');self.addEventListener('install',()=>self.skipWaiting());