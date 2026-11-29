// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8b62402d73aa.js');self.addEventListener('install',()=>self.skipWaiting());