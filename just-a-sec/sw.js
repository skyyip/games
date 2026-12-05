// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-657621b611cd.js');self.addEventListener('install',()=>self.skipWaiting());