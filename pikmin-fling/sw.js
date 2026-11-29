// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-03b49192f80f.js');self.addEventListener('install',()=>self.skipWaiting());