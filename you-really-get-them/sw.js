// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-765049c46848.js');self.addEventListener('install',()=>self.skipWaiting());