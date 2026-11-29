// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3f7e41b43fa2.js');self.addEventListener('install',()=>self.skipWaiting());