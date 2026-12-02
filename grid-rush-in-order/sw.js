// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f500e00b16ff.js');self.addEventListener('install',()=>self.skipWaiting());