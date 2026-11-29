// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2dba5719a4b3.js');self.addEventListener('install',()=>self.skipWaiting());