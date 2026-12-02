// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5facfc554e63.js');self.addEventListener('install',()=>self.skipWaiting());