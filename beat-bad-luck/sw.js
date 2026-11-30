// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-cf4135e24ae0.js');self.addEventListener('install',()=>self.skipWaiting());