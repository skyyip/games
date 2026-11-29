// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-13e4d0ef662a.js');self.addEventListener('install',()=>self.skipWaiting());