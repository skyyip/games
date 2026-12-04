// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-012d8558accd.js');self.addEventListener('install',()=>self.skipWaiting());