// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f8d1de348efc.js');self.addEventListener('install',()=>self.skipWaiting());