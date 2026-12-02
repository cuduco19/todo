using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TodoApi.Controllers;

namespace TodoApi.Tests;

public class HealthControllerTests
{
    [Fact]
    public void Ping_ReturnsOkWithHealthyStatus()
    {
        // Arrange
        var controller = new HealthController();

        // Act
        var result = controller.Ping();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        Assert.NotNull(okResult.Value);
        Assert.Contains("status = ok", okResult.Value.ToString());
    }

    [Fact]
    public void Ping_SupportsGetAndHeadRequestsAnonymously()
    {
        // Arrange
        var method = typeof(HealthController).GetMethod(nameof(HealthController.Ping));
        Assert.NotNull(method);

        // Act
        var getAttr = method.GetCustomAttributes(typeof(HttpGetAttribute), false)
                            .Cast<HttpGetAttribute>()
                            .SingleOrDefault();
        var headAttr = method.GetCustomAttributes(typeof(HttpHeadAttribute), false)
                             .Cast<HttpHeadAttribute>()
                             .SingleOrDefault();
        var allowAnonAttr = method.GetCustomAttributes(typeof(AllowAnonymousAttribute), false)
                                  .SingleOrDefault();

        // Assert
        Assert.NotNull(getAttr);
        Assert.Equal("/ping", getAttr.Template);
        Assert.NotNull(headAttr);
        Assert.Equal("/ping", headAttr.Template);
        Assert.NotNull(allowAnonAttr);
    }
}