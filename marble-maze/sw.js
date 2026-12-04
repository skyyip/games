// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0f800f3e3ddb.js');self.addEventListener('install',()=>self.skipWaiting());