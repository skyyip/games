// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f7773fb2177f.js');self.addEventListener('install',()=>self.skipWaiting());