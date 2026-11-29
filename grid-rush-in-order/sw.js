// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6651642072f6.js');self.addEventListener('install',()=>self.skipWaiting());