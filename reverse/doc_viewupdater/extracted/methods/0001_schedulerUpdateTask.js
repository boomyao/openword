// extracted from /tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js
// method: schedulerUpdateTask#1
// range: 5821..6105

key:"schedulerUpdateTask",value:function(){var e=this,t=window.APP.scheduler,n=t.PRIORITY,a=t.taskName.user_blocking_update,o=n.UserVisiblePriority,i=a;t.scheduleCallback(o,{callback:function(){return e.updateOnIdle()},name:i,interruptFn:function(){return e.interruptSchedulerFn()}})}
