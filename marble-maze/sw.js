// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-655be1ed37d7.js');self.addEventListener('install',()=>self.skipWaiting());