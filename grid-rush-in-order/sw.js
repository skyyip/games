// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-828a3e4b3c6a.js');self.addEventListener('install',()=>self.skipWaiting());