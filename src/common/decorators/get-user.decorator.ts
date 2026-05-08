import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    
    // যদি নির্দিষ্ট প্রপার্টি চাওয়া হয়
    if (data && user) {
      return user[data];
    }
    
    return user;
  },
);