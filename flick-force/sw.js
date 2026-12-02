// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-eab9350b38dd.js');self.addEventListener('install',()=>self.skipWaiting());