// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d9416de7d37f.js');self.addEventListener('install',()=>self.skipWaiting());