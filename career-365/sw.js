// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-fe1dbb93b226.js');self.addEventListener('install',()=>self.skipWaiting());