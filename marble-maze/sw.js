// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-08c97882d56f.js');self.addEventListener('install',()=>self.skipWaiting());