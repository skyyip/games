// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-71ee82641ae1.js');self.addEventListener('install',()=>self.skipWaiting());