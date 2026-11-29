// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2c28eb5bf707.js');self.addEventListener('install',()=>self.skipWaiting());